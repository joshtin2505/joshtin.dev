import type { Block } from 'payload'

export const CodeBlock: Block = {
  slug: 'code',
  interfaceName: 'CodeBlock',
  labels: {
    singular: 'Bloque de Código',
    plural: 'Bloques de Código',
  },
  fields: [
    {
      type: 'row',
      fields: [
        {
          name: 'language',
          type: 'select',
          label: 'Lenguaje',
          defaultValue: 'tsx',
          options: [
            { label: 'TSX / React', value: 'tsx' },
            { label: 'TypeScript', value: 'typescript' },
            { label: 'JavaScript', value: 'javascript' },
            { label: 'Bash / Shell', value: 'bash' },
            { label: 'CSS / Tailwind', value: 'css' },
            { label: 'JSON', value: 'json' },
            { label: 'Markdown', value: 'markdown' },
            { label: 'Texto / Árbol', value: 'text' },
          ],
          admin: {
            width: '40%',
          },
        },
        {
          name: 'filename',
          type: 'text',
          label: 'Archivo o etiqueta (Opcional)',
          admin: {
            width: '60%',
            placeholder: 'ej. src/components/molecules/InputField.tsx',
          },
        },
      ],
    },
    {
      name: 'code',
      type: 'code',
      label: 'Código',
      required: true,
      admin: {
        language: 'typescript',
      },
    },
  ],
}
