import type { CollectionConfig } from 'payload'
import { BlocksFeature, lexicalEditor } from '@payloadcms/richtext-lexical'
import { CodeBlock } from '../blocks/CodeBlock'
import { publishedOrAuthenticated, authenticatedUser } from '../lib/payload/access'
import { revalidateCollectionHook, revalidateDeleteHook } from '../lib/payload/revalidate'

function slugifyAscii(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
}

function extractLexicalText(node: unknown): string {
  if (!node || typeof node !== 'object') return ''
  const record = node as Record<string, unknown>
  const parts: string[] = []
  if (typeof record.text === 'string') {
    parts.push(record.text)
  }
  if (Array.isArray(record.children)) {
    for (const child of record.children) {
      parts.push(extractLexicalText(child))
    }
  }
  if (record.root && typeof record.root === 'object') {
    parts.push(extractLexicalText(record.root))
  }
  return parts.join(' ')
}

export const Posts: CollectionConfig = {
  slug: 'posts',
  labels: {
    singular: 'Artículo',
    plural: 'Blog / Artículos',
  },
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'category', 'featured', '_status', 'publishedAt'],
    group: 'Blog',
    description:
      'Entradas técnicas del blog. Usa el selector de idioma (Español / English) para traducir contenido y SEO.',
    livePreview: {
      url: ({ data }) => {
        const baseUrl = process.env.NEXT_PUBLIC_SERVER_URL || 'http://localhost:3000'
        return data?.slug ? `${baseUrl}/blog/${data.slug}` : `${baseUrl}/blog`
      },
    },
  },
  versions: {
    drafts: {
      autosave: true,
    },
  },
  access: {
    read: publishedOrAuthenticated,
    create: authenticatedUser,
    update: authenticatedUser,
    delete: authenticatedUser,
  },
  hooks: {
    beforeValidate: [
      ({ data }) => {
        if (!data) return data
        if (!data.slug && typeof data.title === 'string' && data.title.trim()) {
          data.slug = slugifyAscii(data.title)
        } else if (typeof data.slug === 'string' && data.slug.trim()) {
          data.slug = slugifyAscii(data.slug)
        }
        return data
      },
    ],
    beforeChange: [
      ({ data }) => {
        if (!data) return data
        const hasManualReadTime =
          typeof data.readTime === 'number' && Number.isFinite(data.readTime) && data.readTime > 0
        if (!hasManualReadTime && data.content) {
          const plain = extractLexicalText(data.content).trim()
          const words = plain ? plain.split(/\s+/).length : 0
          data.readTime = Math.max(1, Math.ceil(words / 200))
        }
        return data
      },
    ],
    afterChange: [revalidateCollectionHook],
    afterDelete: [revalidateDeleteHook],
  },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Contenido',
          fields: [
            {
              name: 'title',
              type: 'text',
              label: 'Título del artículo',
              required: true,
              localized: true,
            },
            {
              name: 'excerpt',
              type: 'textarea',
              label: 'Resumen / Extracto',
              required: true,
              localized: true,
              admin: {
                description:
                  'Resumen conciso para las tarjetas del blog, la home y fallback de meta descripción.',
              },
            },
            {
              name: 'content',
              type: 'richText',
              label: 'Cuerpo del artículo',
              required: true,
              localized: true,
              editor: lexicalEditor({
                features: ({ defaultFeatures }) => [
                  ...defaultFeatures,
                  BlocksFeature({
                    blocks: [CodeBlock],
                  }),
                ],
              }),
              admin: {
                description:
                  'Contenido completo del artículo con editor Lexical (incluye imágenes y Bloques de Código con /code).',
              },
            },
            {
              name: 'coverImage',
              type: 'upload',
              relationTo: 'media',
              label: 'Imagen de portada',
              admin: {
                description: 'Portada principal (recomendado 16:9). Compartida entre idiomas.',
              },
            },
          ],
        },
        {
          label: 'Clasificación & Lectura',
          fields: [
            {
              type: 'row',
              fields: [
                {
                  name: 'category',
                  type: 'select',
                  enumName: 'post_category',
                  label: 'Categoría principal',
                  defaultValue: 'frontend',
                  options: [
                    { label: 'Ingeniería Frontend', value: 'frontend' },
                    { label: 'Arquitectura & Backend', value: 'backend' },
                    { label: 'IA & Agentes', value: 'ai-agents' },
                    { label: 'Cloud & DevOps', value: 'devops' },
                    { label: 'Carrera & Producto', value: 'career' },
                  ],
                  admin: { width: '50%' },
                },
                {
                  name: 'series',
                  type: 'text',
                  label: 'Serie (Opcional)',
                  localized: true,
                  admin: {
                    width: '50%',
                    description: 'Agrupa artículos relacionados (ej. Arquitectura Next.js 15).',
                  },
                },
              ],
            },
            {
              name: 'tags',
              type: 'array',
              label: 'Etiquetas / Tags',
              fields: [
                {
                  name: 'tag',
                  type: 'text',
                  required: true,
                  localized: true,
                },
              ],
            },
            {
              name: 'relatedProjects',
              type: 'relationship',
              relationTo: 'projects',
              hasMany: true,
              label: 'Proyectos relacionados',
              admin: {
                description: 'Vincula proyectos reales del portafolio mencionados en este artículo.',
              },
            },
          ],
        },
        {
          label: 'SEO & Publicación',
          fields: [
            {
              name: 'metaTitle',
              type: 'text',
              label: 'Título SEO (Meta Title)',
              localized: true,
              admin: {
                description: 'Si se deja vacío, se usa el título del artículo.',
              },
            },
            {
              name: 'metaDescription',
              type: 'textarea',
              label: 'Descripción SEO (Meta Description)',
              localized: true,
              admin: {
                description: 'Si se deja vacía, se usa el extracto del artículo.',
              },
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'canonicalUrl',
                  type: 'text',
                  label: 'URL canónica externa (Opcional)',
                  admin: {
                    width: '50%',
                    description: 'Úsalo si el artículo se publicó primero en otro medio.',
                  },
                },
                {
                  name: 'ogImage',
                  type: 'upload',
                  relationTo: 'media',
                  label: 'Imagen Open Graph (1200x630)',
                  admin: {
                    width: '50%',
                  },
                },
              ],
            },
          ],
        },
      ],
    },
    // Sidebar metadata
    {
      name: 'slug',
      type: 'text',
      label: 'URL Slug',
      required: true,
      unique: true,
      index: true,
      admin: {
        position: 'sidebar',
        description: 'Se genera automáticamente sin tildes si lo dejas vacío.',
      },
    },
    {
      name: 'publishedAt',
      type: 'date',
      label: 'Fecha de publicación',
      admin: {
        position: 'sidebar',
        date: {
          pickerAppearance: 'dayAndTime',
        },
      },
    },
    {
      name: 'author',
      type: 'relationship',
      relationTo: 'users',
      label: 'Autor',
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'featured',
      type: 'checkbox',
      label: 'Destacar artículo',
      defaultValue: false,
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'readTime',
      type: 'number',
      label: 'Tiempo de lectura (min)',
      admin: {
        position: 'sidebar',
        description: 'Déjalo vacío para calcularlo automáticamente desde el texto.',
      },
    },
  ],
}
