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
      for (const role of roles)
        actions.addRoute({
          path: '/projects/' + role.id,
          component: '@site/src/studio/field/Workshop.jsx',
          exact: true,
        })
      actions.addRoute({
        path: '/projects/forecast',
        component: '@site/src/studio/field/Forecast.jsx',
        exact: true,
      })
      actions.addRoute({
        path: '/workshops/sql',
        component: '@site/src/studio/field/SQLClass.jsx',
        exact: true,
      })
      for (const l of lessons)
        actions.addRoute({
          path: '/lessons/' + l.slug,
          component: l.retail ? '@site/src/studio/retail/Retail.jsx' : '@site/src/studio/Lesson.jsx',
          exact: true,
        })
    },
  }
}
