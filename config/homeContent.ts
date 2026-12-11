import { z } from 'zod'

const text = z.string().min(1)
const localizedText = z.strictObject({ ja: text, en: text })
const paragraphs = z.tuple([text], text)
const profile = z.strictObject({
  name: localizedText,
  image: z.strictObject({
    src: text.startsWith('/'),
    width: z.int().positive(),
    height: z.int().positive(),
    alt: localizedText
  }),
  paragraphs: z.strictObject({ ja: paragraphs, en: paragraphs })
})

const link = z.strictObject({
  title: text,
  titleLang: text.optional(),
  url: z.url(),
  image: text.startsWith('/service-icons/')
})

const skill = z.strictObject({
  name: z.union([text, localizedText]),
  image: text.startsWith('/skill-icons/')
})

const datedEntry = z.strictObject({
  key: text,
  title: text,
  date: z.iso.date(),
  url: z.url()
})

const cover = {
  image: text.startsWith('/'),
  imageWidth: z.int().positive(),
  imageHeight: z.int().positive()
}

const work = datedEntry.extend({
  description: localizedText,
  github: z.url(),
  category: z.enum(['web', 'extension', 'library', 'cli']),
  image: text.startsWith('/work-icons/').optional(),
  publicationEnded: z.boolean().optional(),
  titleLang: text.optional()
})

const book = datedEntry.extend({
  ...cover,
  format: localizedText,
  description: localizedText
})

const talk = datedEntry.extend({
  ...cover,
  format: text,
  eventTitle: text,
  eventUrl: z.url(),
  titleLang: text.optional(),
  eventTitleLang: text.optional(),
  englishTitle: text.optional(),
  englishEventTitle: text.optional()
})

const supportLink = link.extend({
  key: text,
  title: z.union([text, localizedText])
})

const sections = z.discriminatedUnion('type', [
  z.strictObject({ type: z.literal('profile') }),
  z.strictObject({ type: z.literal('links'), title: localizedText, items: z.array(link) }),
  z.strictObject({ type: z.literal('skills'), title: localizedText, items: z.array(skill) }),
  z.strictObject({
    type: z.literal('works'),
    title: localizedText,
    categories: z.record(work.shape.category, localizedText),
    discontinued: localizedText,
    items: z.array(work)
  }),
  z.strictObject({ type: z.literal('books'), title: localizedText, items: z.array(book) }),
  z.strictObject({ type: z.literal('talks'), title: localizedText, items: z.array(talk) }),
  z.strictObject({ type: z.literal('support'), title: localizedText, items: z.array(supportLink) })
])

/** 本文と掲載順をビルド時に検証し、HTMLとMarkdownに同じデータを渡す。 */
export const homeContentSchema = z.strictObject({
  profile,
  sections: z.array(sections).min(1)
    .refine(items => new Set(items.map(item => item.type)).size === items.length, 'セクションは重複できません。')
})

export type HomeContent = z.infer<typeof homeContentSchema>
export type HomeSection = HomeContent['sections'][number]
export type SectionOf<Type extends HomeSection['type']> = Extract<HomeSection, { type: Type }>
