import type { CollectionConfig } from 'payload'
import { publicRead, authenticatedUser } from '../lib/payload/access'
import { revalidateCollectionHook, revalidateDeleteHook } from '../lib/payload/revalidate'

export const Experiences: CollectionConfig = {
  slug: 'experiences',
  labels: {
    singular: 'Experiencia Laboral',
    plural: 'Experiencias',
  },
  admin: {
    useAsTitle: 'company',
    defaultColumns: ['company', 'role', 'startDate', 'isCurrent', 'order'],
    group: 'Portafolio',
    description: 'Usa el selector de idioma superior (Español / English) para traducir empresa, rol, resumen y logros.',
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
  fields: [
    {
      name: 'company',
      type: 'text',
      label: 'Empresa / Organización',
      required: true,
      localized: true,
      admin: {
        description: 'Traducible ES / EN (si es nombre propio, puedes dejarlo igual o usar el fallback automático).',
      },
    },
    {
      name: 'role',
      type: 'text',
      label: 'Cargo / Rol',
      required: true,
      localized: true,
    },
    {
      name: 'startDate',
      type: 'text',
      required: true,
      admin: {
        description: 'Fecha o periodo de inicio (ej. 2023-01 o Enero 2023)',
      },
    },
    {
      name: 'endDate',
      type: 'text',
      admin: {
        description: 'Fecha o periodo de finalización',
        condition: (data) => !data?.isCurrent,
      },
    },
    {
      name: 'isCurrent',
      type: 'checkbox',
      label: 'Actualmente trabajando aquí',
      defaultValue: false,
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'summary',
      type: 'textarea',
      localized: true,
      admin: {
        description: 'Descripción concisa de tu rol y responsabilidades',
      },
    },
    {
      name: 'achievements',
      type: 'array',
      label: 'Logros y resultados clave',
      fields: [
        {
          name: 'item',
          type: 'text',
          required: true,
          localized: true,
        },
      ],
    },
    {
      name: 'techStack',
      type: 'relationship',
      relationTo: 'skills',
      hasMany: true,
      label: 'Tecnologías utilizadas',
    },
    {
      name: 'companyUrl',
      type: 'text',
      admin: {
        description: 'Enlace al sitio web de la empresa',
      },
    },
    {
      name: 'order',
      type: 'number',
      defaultValue: 0,
      admin: {
        position: 'sidebar',
      },
    },
  ],
}
