/* Live tools hosted on ChatGPT Sites. Cards open them in a new tab. GitHub is not needed for these links. */
export interface ToolDef { id: string; name: string; url: string; tip: string; icon: 'patch' }
export const TOOLS: ToolDef[] = [
  { id: 'patch-lab', name: 'Patch Lab', url: 'https://patch-lab.checkmarkaudio.chatgpt.site/', tip: 'Sound design practice. Open here or in a new tab.', icon: 'patch' },
]
export const toolById = (id: string) => TOOLS.find(t => t.id === id)!
