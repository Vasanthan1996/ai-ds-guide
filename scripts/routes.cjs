module.exports = function studio() {
  return {
    name: 'arivu-studio',
    async contentLoaded({ actions }) {
      const { courses, coursePath, roles } = await import('../src/studio/courses.mjs')
      const { lessons } = await import('../src/studio/lessons.mjs')
      const paths = [
        '/courses',
        '/practice',
        '/my-learning',
        '/paths',
        '/projects',
        '/explore',
        '/videos',
        '/interviews',
        '/visuals',
        ...courses.map(coursePath),
        ...roles.map((role) => '/paths/' + role.id),
      ]
      for (const path of paths)
        actions.addRoute({ path, component: '@site/src/studio/Hub.jsx', exact: true })
      for (const l of lessons)
        actions.addRoute({
          path: '/lessons/' + l.slug,
          component: '@site/src/studio/Lesson.jsx',
          exact: true,
        })
    },
  }
}
