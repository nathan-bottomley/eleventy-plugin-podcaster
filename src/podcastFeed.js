import rssPlugin from '@11ty/eleventy-plugin-rss'
import { readFileSync } from 'node:fs'
import path from 'node:path'
import isEpisodePost from './isEpisodePost.js'

export default function (eleventyConfig, options = {}) {
  if (!('addTemplate' in eleventyConfig)) {
    console.error('[podcaster] Eleventy plugin compatibility: Virtual Templates are required for this plugin — please use Eleventy v3.0 or newer.')
  }

  const episodePostsGlob = options.episodePostsDirectory.split(path.sep).join('/') + '/**'

  const podcastFeedPath = path.join(import.meta.dirname, './podcastFeed.njk')
  eleventyConfig.addTemplate('feed.njk', readFileSync(podcastFeedPath, 'utf8'), {
    eleventyExcludeFromCollections: true,
    eleventyImport: {
      collections: ['episodePost']
    },
    script: options?.feedScript,
    stylesheet: options?.feedStylesheet
  })

  const chaptersPath = path.join(import.meta.dirname, './chapters.njk')
  eleventyConfig.addTemplate('chapters.njk', readFileSync(chaptersPath, 'utf8'), {
    eleventyExcludeFromCollections: true,
    eleventyImport: {
      collections: ['episodePostWithChapters']
    }
  })

  eleventyConfig.addPlugin(rssPlugin, {
    posthtmlRenderOptions: {
      closingSingleTag: 'default' // opt-out of <img/>-style XHTML single tags
    }
  })

  eleventyConfig.addCollection('episodePost', (collectionApi) => {
    return collectionApi
      .getFilteredByGlob(episodePostsGlob)
      .filter(item => isEpisodePost(item.data, options))
      // sort order explicit: presence of template data files disrupts it otherwise
      .sort((a, b) => a.date - b.date)
  })

  // included for backward compatibility, will be deprecated in 3.0
  eleventyConfig.addCollection('podcastEpisode', (collectionApi) => {
    return collectionApi
      .getFilteredByGlob(episodePostsGlob)
      .filter(item => isEpisodePost(item.data, options))
      .sort((a, b) => a.date - b.date)
  })

  eleventyConfig.addCollection('episodePostWithChapters', (collectionApi) => {
    return collectionApi.getFilteredByGlob(episodePostsGlob).filter(item => isEpisodePost(item.data, options) &&
                                         item.data.episode?.chapters &&
                                         typeof item.data.episode.chapters !== 'string')
  })
}
