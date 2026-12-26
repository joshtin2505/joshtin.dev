import type { CollectionConfig } from 'payload'
import { publicRead, authenticatedUser } from '../lib/payload/access'
import { revalidateCollectionHook, revalidateDeleteHook } from '../lib/payload/revalidate'

export const Education: CollectionConfig = {
  slug: 'education',
  labels: {
    singular: 'Formación / Educación',
    plural: 'Educación',
  },
  admin: {
    useAsTitle: 'institution',
    defaultColumns: ['institution', 'area', 'startDate', 'isCurrent', 'order'],
    group: 'Portafolio',
    description: 'Estudios académicos, pregrados y certificaciones mostrados en el CV.',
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
      name: 'institution',
      type: 'text',
      label: 'Institución',
      required: true,
      localized: true,
      admin: {
        description: 'Nombre de la universidad o plataforma educativa (traducible ES / EN).',
      },
    },
    {
      type: 'row',
      fields: [
        {
          name: 'area',
          type: 'text',
          label: 'Título / Programa',
          required: true,
          localized: true,
          admin: {
            width: '60%',
            description: 'Ej: Ingeniería de Sistemas / Systems Engineering.',
          },
        },
        {
          name: 'studyType',
          type: 'text',
          label: 'Nivel / Tipo',
          localized: true,
          admin: {
            width: '40%',
            description: 'Ej: Pregrado, Diplomado, Certificación.',
          },
        },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'startDate',
          type: 'text',
          label: 'Fecha de inicio',
          required: true,
          admin: {
            width: '50%',
            description: 'Formato YYYY-MM o YYYY (compartido entre idiomas).',
          },
        },
        {
          name: 'endDate',
          type: 'text',
          label: 'Fecha de finalización',
          admin: {
            width: '50%',
            condition: (data) => !data?.isCurrent,
            description: 'Formato YYYY-MM o YYYY.',
          },
        },
      ],
    },
    {
      name: 'isCurrent',
      type: 'checkbox',
      label: 'En curso actualmente',
      defaultValue: false,
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'summary',
      type: 'textarea',
      label: 'Enfoque / Detalles adicionales',
      localized: true,
    },
    {
      name: 'url',
      type: 'text',
      label: 'Sitio web de la institución',
      admin: {
        description: 'URL opcional con https:// (compartida entre idiomas).',
      },
    },
    {
      name: 'order',
      type: 'number',
      label: 'Orden de aparición',
      defaultValue: 0,
      admin: {
        position: 'sidebar',
        description: 'Menor número aparece primero.',
      },
    },
  ],
}
