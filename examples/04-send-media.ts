/**
 * Upload a file into the creator's vault (streamed from disk; never with the API token on the storage PUT),
 * then send it.
 *
 *   EVVA_CREATOR_ID=… EVVA_CONVERSATION_ID=… EVVA_MEDIA_PATH=./photo.jpg EVVA_MEDIA_TYPE=image/jpeg node examples/04-send-media.ts
 */
import { clientFromEnv, required } from './env.js';

const evva = clientFromEnv();
const creatorId = required('EVVA_CREATOR_ID');
const conversationId = required('EVVA_CONVERSATION_ID');

const { asset } = await evva.media.upload(creatorId, {
  source: { path: required('EVVA_MEDIA_PATH') },
  mimeType: required('EVVA_MEDIA_TYPE'),
  library: 'private',
});
console.log('uploaded asset', asset.id);

const result = await evva.messages.sendMedia(creatorId, conversationId, {
  attachments: [{ mediaAssetId: asset.id, caption: 'Just for you' }],
  text: 'Here it is',
});
console.log('sent', result.message.id);
