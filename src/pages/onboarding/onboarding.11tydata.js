/* each lesson loads the shared drawing kit and its own picture */
module.exports = { eleventyComputed: { scripts: d => d.l ? ['onboarding/figures.js', 'scene-kit/break.js', ...(d.l.scene.ride ? ['scene-kit/lens.js'] : []), 'onboarding/kit.js', `onboarding/scenes/${d.l.scene.name}.js`, 'onboarding/stage.js', 'onboarding/course.js'] : d.scripts } };
