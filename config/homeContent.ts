import { z } from 'zod'

const text = z.string().min(1)
const localizedText = z.strictObject({ ja: text, en: text })
const displayText = z.union([text, localizedText])
const optionalNote = z.strictObject({ ja: text.optional(), en: text.optional() })
const paragraphs = z.tuple([text], text)
const image = z.strictObject({
  src: text.startsWith('/'),
  width: z.int().positive(),
  height: z.int().positive(),
  alt: displayText
})

const profile = z.strictObject({
  name: localizedText,
  image,
  paragraphs: z.strictObject({ ja: paragraphs, en: paragraphs })
})

const icon = z.enum([
  'i-simple-icons-github', 'i-simple-icons-x', 'i-lucide-globe',
  'i-lucide-code', 'i-lucide-puzzle', 'i-lucide-terminal'
])

const badge = z.strictObject({
  title: displayText,
  image: text.startsWith('/').optional()
})

const link = badge.extend({
  titleLang: text.optional(),
  url: z.url()
})

const cardLink = link.omit({ image: true }).extend({
  label: displayText.optional(),
  icon: icon.optional(),
  note: optionalNote.optional()
})

const cardImage = image.extend({
  markdown: z.boolean().optional()
})

const card = z.strictObject({
  key: text,
  title: displayText,
  titleLang: text.optional(),
  url: z.url().optional(),
  linkDisabled: z.boolean().optional(),
  linkLabel: displayText.optional(),
  subtitle: optionalNote.optional(),
  date: z.iso.date().optional(),
  meta: displayText.optional(),
  description: displayText.optional(),
  badge: displayText.optional(),
  thumbnail: text.startsWith('/').optional(),
  fallbackIcon: icon.optional(),
  image: cardImage.optional(),
  links: z.array(cardLink).optional()
}).transform(({ url, linkDisabled, ...entry }) => ({
  ...entry,
  ...(url && !linkDisabled && { url })
}))

const section = z.strictObject({ id: text, title: localizedText })
const sections = z.discriminatedUnion('layout', [
  z.strictObject({ id: text, layout: z.literal('profile') }),
  section.extend({ layout: z.literal('links'), sameAs: z.boolean().optional(), items: z.array(link) }),
  section.extend({ layout: z.literal('badges'), items: z.array(badge) }),
  section.extend({
    layout: z.literal('cards'),
    appearance: z.enum(['icon', 'portrait', 'landscape']),
    items: z.array(card)
  })
])

/** 本文と掲載順をビルド時に検証し、HTMLとMarkdownに同じデータを渡す。 */
export const homeContentSchema = z.strictObject({
  profile,
  sections: z.array(sections).min(1)
    .refine(items => new Set(items.map(item => item.id)).size === items.length, 'セクションIDは重複できません。')
})

export type HomeContent = z.infer<typeof homeContentSchema>
export type HomeSection = HomeContent['sections'][number]
export type SectionOf<Layout extends HomeSection['layout']> = Extract<HomeSection, { layout: Layout }>
export type ContentCard = z.infer<typeof card>
export type DisplayText = z.infer<typeof displayText>
export type IconName = z.infer<typeof icon>
