# {{{title}}}

![{{{linkLabel profileImageAlt}}}](<{{{profileImageUrl}}}>)

{{{profile.summary}}}

{{{profile.development}}}

{{{profile.hobbies}}}

## {{{headings.links}}}

{{#each serviceLinks}}
- [{{{linkLabel title}}}](<{{{url}}}>)
{{/each}}

## {{{headings.skills}}}

{{#each skills}}
- {{{this}}}
{{/each}}

## {{{headings.works}}}

{{#each works}}
{{#if publicationEnded}}
### {{{title}}}（{{{@root.publicationEndedLabel}}}）
{{else}}
### [{{{linkLabel title}}}](<{{{url}}}>)
{{/if}}

{{{lookup @root.categories category}}} / {{{date}}}
{{#with (lookup description @root.locale)}}

{{{this}}}
{{/with}}
{{#if sourceUrl}}

[GitHub](<{{{sourceUrl}}}>)
{{/if}}

{{/each}}
## {{{headings.books}}}

{{#each books}}
### [{{{linkLabel title}}}](<{{{url}}}>)

![{{{linkLabel coverLabel}}}](<{{{coverUrl}}}>)

{{{lookup format @root.locale}}} / {{{date}}}

{{{lookup description @root.locale}}}

{{/each}}
## {{{headings.talks}}}

{{#each talks}}
### [{{{linkLabel title}}}](<{{{url}}}>)

![{{{linkLabel coverLabel}}}](<{{{coverUrl}}}>)

{{#if englishTitle}}
{{{englishTitle}}}

{{/if}}
{{{format}}} / {{{date}}}

[{{{linkLabel eventTitle}}}](<{{{eventUrl}}}>)

{{#if englishEventTitle}}
{{{englishEventTitle}}}

{{/if}}
{{/each}}
## {{{headings.support}}}

{{#each supportLinks}}
- [{{{linkLabel title}}}](<{{{url}}}>)
{{/each}}
