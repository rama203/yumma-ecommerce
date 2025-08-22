// backend/utils/cloudinary-provider.js
import { BaseProvider } from '@adminjs/upload'
import { v2 as cloudinary } from 'cloudinary'
import streamifier from 'streamifier'

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
})

export class CloudinaryProvider extends BaseProvider {
  async upload(file, key, context) {
    const upload = await new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        { public_id: key },
        (error, result) => {
          if (error) return reject(error)
          resolve(result)
        }
      )
      streamifier.createReadStream(file.buffer).pipe(stream)
    })
    return upload.secure_url
  }

  async delete(key, bucket, context) {
    await cloudinary.uploader.destroy(key)
  }

  async path(key, bucket, context) {
    return cloudinary.url(key)
  }
}