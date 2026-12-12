# {{{title}}}

[{{siteName}}](<{{{homeUrl}}}>)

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

{{{format}}} / {{date}}

{{{description}}}

![{{coverLabel}}](<{{{coverUrl}}}>)

{{/books}}
## {{{headings.talks}}}

{{#talks}}
### [{{title}}](<{{{url}}}>)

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
![{{coverLabel}}](<{{{coverUrl}}}>)

{{/talks}}
## {{{headings.support}}}

{{#supportLinks}}
- [{{title}}](<{{{url}}}>)
{{/supportLinks}}
