// src/blogs/blogRepository.js
import { parseFrontMatter } from '../utils/frontMatterParser'
import { blogSources } from './index.js'

// 预解析所有文章
const postMetadata = {}
const postContents = {}

for (const [slug, rawContent] of Object.entries(blogSources)) {
  // 验证文件名格式
  if (!/^[a-z0-9][a-z0-9_]*$/.test(slug)) {
    console.warn(`文件名格式错误: ${slug}`)
    continue
  }

  const parsed = parseFrontMatter(rawContent)

  postMetadata[slug] = {
    slug,
    ...parsed.meta,
  }

  postContents[slug] = () => parsed.content
}

/**
 * 根据头部字段值查找文件名
 */
export function findPostSlugsByField(fieldName, fieldValue, options = {}) {
  const { matchType = 'exact', includeDrafts = false } = options

  const allSlugs = Object.keys(postMetadata).filter((slug) => {
    if (!includeDrafts && postMetadata[slug].draft) {
      return false
    }
    return true
  })

  return allSlugs.filter((slug) => {
    const meta = postMetadata[slug]
    const fieldValues = meta[fieldName]

    if (fieldValues === undefined || fieldValues === null) {
      return false
    }

    if (matchType === 'exact') {
      if (Array.isArray(fieldValues)) {
        return fieldValues.includes(fieldValue)
      } else {
        return fieldValues === fieldValue
      }
    } else if (matchType === 'contains') {
      if (Array.isArray(fieldValues)) {
        return fieldValues.some((val) => val?.toString().includes(fieldValue.toString()))
      } else {
        return fieldValues.toString().includes(fieldValue.toString())
      }
    }

    return false
  })
}

/**
 * 根据文件名获取文章正文内容
 */
export function getPostContent(slug) {
  const getContent = postContents[slug]
  if (!getContent) {
    return null
  }
  return getContent()
}

/**
 * 获取所有文章的文件名
 */
export function getAllPostSlugs(includeDrafts = false) {
  return Object.keys(postMetadata).filter((slug) => {
    if (!includeDrafts && postMetadata[slug].draft) {
      return false
    }
    return true
  })
}

/**
 * 获取完整文章（包含元数据和内容）
 */
export function getPostBySlug(slug) {
  const metadata = postMetadata[slug]
  if (!metadata) return null

  return {
    ...metadata,
    content: postContents[slug](),
  }
}
