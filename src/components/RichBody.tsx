import { pagePath } from '@/lib/system-pages'
import { LinkJSXConverter, RichText, type JSXConvertersFunction } from '@payloadcms/richtext-lexical/react'

type Data = Parameters<typeof RichText>[0]['data']

/** Internal links in rich text: news → /berita/<slug>, campaigns → /kempen/<slug>, pages → /<slug>. */
const converters: JSXConvertersFunction = ({ defaultConverters }) => ({
  ...defaultConverters,
  ...LinkJSXConverter({
    internalDocToHref: ({ linkNode }) => {
      const doc = linkNode.fields.doc
      const v = doc?.value && typeof doc.value === 'object' ? (doc.value as { slug?: string | null }) : null
      if (!v?.slug) return '#'
      const s = encodeURIComponent(v.slug)
      if (doc?.relationTo === 'news') return `/berita/${s}`
      if (doc?.relationTo === 'campaigns') return `/kempen/${s}`
      if (doc?.relationTo === 'pages') return pagePath(v.slug)
      return '#'
    },
  }),
})

/** Lexical rich text inside `.art-body` (the article typography of the site). */
export function RichBody({ data, className = 'art-body' }: { data: unknown; className?: string }) {
  if (!data) return null
  return (
    <div className={className}>
      <RichText data={data as Data} converters={converters} disableContainer />
    </div>
  )
}
