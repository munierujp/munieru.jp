# {{{site.name}}} ({{{site.alternateName}}})

[{{nuxtSiteConfig.name}}](<{{{homeUrl}}}>)

{{{profile.summary}}}

{{{profile.development}}}

{{{profile.hobbies}}}

![{{ui.profileImage}}](<{{{profileImageUrl}}}>)

## {{{ui.headings.links}}}

{{#serviceLinks}}
- [{{title}}](<{{{url}}}>)
{{/serviceLinks}}

## {{{ui.headings.skills}}}

{{#skills}}
- {{{.}}}
{{/skills}}

## {{{ui.headings.works}}}

{{#works}}
{{#publicationEnded}}
### {{{title}}}（{{{ui.publicationEnded}}}）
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
## {{{ui.headings.books}}}

{{#books}}
### [{{title}}](<{{{url}}}>)

{{{format}}} / {{date}}

{{{description}}}

![{{coverLabel}}](<{{{coverUrl}}}>)

{{/books}}
## {{{ui.headings.talks}}}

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
## {{{ui.headings.support}}}

{{#supportLinks}}
- [{{title}}](<{{{url}}}>)
{{/supportLinks}}
