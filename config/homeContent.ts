import { z } from 'zod'

const profile = z.strictObject({
  summary: z.string().min(1),
  development: z.string().min(1),
  hobbies: z.string().min(1)
})

const serviceLink = z.strictObject({
  title: z.string().min(1),
  titleLang: z.string().optional(),
  url: z.url(),
  image: z.string().startsWith('/service-icons/')
})

/** YAMLをビルド時に検証し、HTMLとMarkdownに同じデータを渡す。 */
export const homeContentSchema = z.strictObject({
  sections: z.array(z.enum(['profile', 'links', 'skills', 'works', 'books', 'talks', 'support']))
    .min(1)
    .refine(sections => new Set(sections).size === sections.length, 'セクションは重複できません。'),
  profile: z.strictObject({ ja: profile, en: profile }),
  links: z.array(serviceLink)
})

export type HomeContent = z.infer<typeof homeContentSchema>
