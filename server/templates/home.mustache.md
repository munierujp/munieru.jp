# {{{title}}}

{{{profile.summary}}}

{{{profile.development}}}

{{{profile.hobbies}}}

![{{profileImageAlt}}](<{{{profileImageUrl}}}>)

## {{{headings.links}}}

{{#serviceLinks}}
- [{{title}}](<{{{url}}}>)
{{/serviceLinks}}

## {{{headings.skills}}}

{{#skills}}
- {{{.}}}
{{/skills}}

## {{{headings.works}}}

{{#works}}
{{#publicationEnded}}
### {{{title}}}（{{{publicationEndedLabel}}}）
{{/publicationEnded}}
{{^publicationEnded}}
### [{{title}}](<{{{url}}}>)
{{/publicationEnded}}

{{{category}}} / {{date}}
{{#description}}

{{{description}}}
{{/description}}
{{#sourceUrl}}

[GitHub](<{{{sourceUrl}}}>)
{{/sourceUrl}}

{{/works}}
## {{{headings.books}}}

{{#books}}
### [{{title}}](<{{{url}}}>)

![{{coverLabel}}](<{{{coverUrl}}}>)

{{{format}}} / {{date}}

{{{description}}}

{{/books}}
## {{{headings.talks}}}

{{#talks}}
### [{{title}}](<{{{url}}}>)

![{{coverLabel}}](<{{{coverUrl}}}>)

{{#isEnglish}}
{{#englishTitle}}
{{{englishTitle}}}

{{/englishTitle}}
{{/isEnglish}}
{{{format}}} / {{date}}

[{{eventTitle}}](<{{{eventUrl}}}>)

{{#isEnglish}}
{{#englishEventTitle}}
{{{englishEventTitle}}}

{{/englishEventTitle}}
{{/isEnglish}}
{{/talks}}
## {{{headings.support}}}

{{#supportLinks}}
- [{{title}}](<{{{url}}}>)
{{/supportLinks}}
