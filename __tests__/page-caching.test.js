/**
 * Cost guard (Dec 2026): middleware ran on all 33,000 requests a fortnight, and every visit to a crystal or
 * blog page read the database, which kept it awake most of the day. These read the source declarations,
 * because one line in a page file is enough to undo it.
 */
const fs = require('fs')
const path = require('path')

const root = path.join(__dirname, '..')
const read = (rel) => fs.readFileSync(path.join(root, rel), 'utf8')

describe('public pages do not run per request', () => {
  test('there is no middleware', () => {
    for (const file of ['middleware.ts', 'middleware.js', 'src/middleware.ts']) {
      expect(fs.existsSync(path.join(root, file))).toBe(false)
    }
  })

  test.each(['app/crystals/[id]/page.tsx', 'app/blog/[slug]/page.tsx'])('%s is cached after its first visit', (file) => {
    const source = read(file)
    expect(source).toMatch(/export const revalidate = 86400/)
    // Next only caches a [param] page when this exists, even if it returns nothing
    expect(source).toMatch(/export function generateStaticParams/)
    expect(source).not.toMatch(/searchParams|force-dynamic/)
  })

  test('the blog index is cached', () => {
    expect(read('app/blog/page.tsx')).not.toMatch(/force-dynamic/)
  })

  test('the directory applies the filters per request but reads the cached catalogue', () => {
    const source = read('app/crystals/page.tsx')
    expect(source).toMatch(/getCatalogue\(\)/)
    expect(source).not.toMatch(/VERCEL_URL|fetch\(/)
    // Without force-dynamic, Next 13 builds it once with no filters and never refreshes it
    expect(source).toMatch(/export const dynamic = "force-dynamic"/)
  })

  test('saving a crystal or a post drops the cached pages', () => {
    expect(read('pages/crystals/add.tsx')).toMatch(/\/api\/crystal-cache/)
    expect(read('pages/crystals/[id]/update.tsx')).toMatch(/\/api\/crystal-cache/)
    expect(read('app/api/blog/[id]/route.ts').match(/revalidatePath\('\/blog', 'layout'\)/g)).toHaveLength(2)
  })
})
