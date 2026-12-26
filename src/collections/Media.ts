import type { CollectionConfig } from 'payload'
import { publicRead, authenticatedUser } from '../lib/payload/access'
import { revalidateCollectionHook, revalidateDeleteHook } from '../lib/payload/revalidate'

export const Media: CollectionConfig = {
  slug: 'media',
  labels: {
    singular: 'Archivo Multimedia',
    plural: 'Multimedia',
  },
  admin: {
    group: 'Sistema & Configuración',
  },
  access: {
    read: publicRead,
    create: authenticatedUser,
    update: authenticatedUser,
    delete: authenticatedUser,
  },
  hooks: {
    afterChange: [revalidateCollectionHook],
    afterDelete: [revalidateDeleteHook],
  },
  upload: {
    staticDir: 'public/media',
    imageSizes: [
      {
        name: 'thumbnail',
        width: 400,
        height: 300,
        position: 'centre',
      },
      {
        name: 'card',
        width: 768,
        height: 432,
        position: 'centre',
      },
    ],
    adminThumbnail: 'thumbnail',
    mimeTypes: ['image/*'],
  },
  fields: [
    {
      name: 'alt',
      type: 'text',
      required: true,
      localized: true,
    },
  ],
}
