export const site = new URL(process.env.SITE_URL || 'https://medicalit-eu.github.io/design-system/')
if (!site.pathname.endsWith('/')) site.pathname += '/'
export const url = (path = '') => new URL(path, site).href
export const to = (path = '') => site.pathname + path
export const version = '0.21.0'
export const repo = 'https://github.com/medicalit-eu/design-system'
export const contact = 'info@ng-sos.com'
export const agentSkillName = 'ng-sos-design'
export const agentSkillZip = `downloads/skills/${agentSkillName}.zip`
