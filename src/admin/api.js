// Talks to /api/admin. Keeps the security token the server asks for on every change.
let csrf = ''
let signedOut = () => {}

export class ApiError extends Error {
  constructor(message, status, field) {
    super(message)
    this.status = status
    this.field = field
  }
}

export function onSignedOut(callback) { signedOut = callback }

export async function api(method, path, data) {
  const isForm = data instanceof FormData
  const send = () => fetch(`/api/admin/${path}`, {
    method: method === 'GET' ? 'GET' : 'POST',
    headers: {
      'X-CSRF': csrf,
      ...(method === 'PUT' || method === 'DELETE' ? { 'X-Method': method } : {}),
      ...(data && !isForm ? { 'Content-Type': 'application/json' } : {}),
    },
    body: data && (isForm ? data : JSON.stringify(data)),
  }).catch(() => { throw new ApiError('No connection. Check your internet, then try again.', 0) })

  let reply = await send()
  if (reply.status === 419) { // the session was replaced: fetch the new token and try once more
    await api('GET', 'session')
    reply = await send()
  }
  if (!reply.headers.get('content-type')?.includes('json')) {
    throw new ApiError('The admin needs the PHP part of the site, and it is not answering here.', reply.status)
  }
  const result = await reply.json()
  if (result?.csrf) csrf = result.csrf
  if (reply.status === 401 && path !== 'login') signedOut()
  if (!reply.ok) throw new ApiError(result.error, reply.status, result.field)
  return result
}

/** Shrinks a photo in the browser, turned the right way up, so it uploads fast and fits any host's limit. */
export async function uploadPhoto(file) {
  let photo
  try {
    const picture = await createImageBitmap(file, { imageOrientation: 'from-image' })
    const scale = Math.min(1, 1600 / Math.max(picture.width, picture.height))
    const canvas = document.createElement('canvas')
    canvas.width = Math.max(1, Math.round(picture.width * scale))
    canvas.height = Math.max(1, Math.round(picture.height * scale))
    const pen = canvas.getContext('2d')
    pen.imageSmoothingQuality = 'high'
    pen.drawImage(picture, 0, 0, canvas.width, canvas.height)
    const type = file.type === 'image/jpeg' ? 'image/jpeg' : 'image/webp' // webp keeps transparency
    photo = (await new Promise((done) => canvas.toBlob(done, type, 0.93))) ?? file
  } catch {
    throw new ApiError('That photo could not be opened. Use a JPG, PNG or WebP.', 422)
  }
  const form = new FormData()
  form.append('photo', photo, 'photo')
  form.append('name', file.name ?? '')
  return api('POST', 'upload', form)
}
