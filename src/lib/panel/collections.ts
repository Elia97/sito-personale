import { definePanelCollections } from '@elia97/pannello'

import { worksSchema } from '@/lib/schemas/works'

export const collections = definePanelCollections({
  works: { title: 'Lavori', folder: 'src/content/works', format: 'yaml', schema: worksSchema },
})
