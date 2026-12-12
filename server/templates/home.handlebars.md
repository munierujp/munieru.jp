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

{{{category}}} / {{{date}}}
{{#if description}}

{{{description}}}
{{/if}}
{{#if sourceUrl}}

[GitHub](<{{{sourceUrl}}}>)
{{/if}}

{{/each}}
## {{{headings.books}}}

{{#each books}}
### [{{{linkLabel title}}}](<{{{url}}}>)

![{{{linkLabel coverLabel}}}](<{{{coverUrl}}}>)

{{{format}}} / {{{date}}}

{{{description}}}

{{/each}}
## {{{headings.talks}}}

{{#each talks}}
### [{{{linkLabel title}}}](<{{{url}}}>)

![{{{linkLabel coverLabel}}}](<{{{coverUrl}}}>)

{{#if @root.isEnglish}}
{{#if englishTitle}}
{{{englishTitle}}}

{{/if}}
{{/if}}
{{{format}}} / {{{date}}}

[{{{linkLabel eventTitle}}}](<{{{eventUrl}}}>)

{{#if @root.isEnglish}}
{{#if englishEventTitle}}
{{{englishEventTitle}}}

{{/if}}
{{/if}}
{{/each}}
## {{{headings.support}}}

{{#each supportLinks}}
- [{{{linkLabel title}}}](<{{{url}}}>)
{{/each}}
