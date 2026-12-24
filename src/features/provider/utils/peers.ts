import type { ChatPeerRef } from '@/navigation/types';

import type { ProviderRequest } from '../api/types';

/** The customer behind a request, as the chat screen needs them. */
export function customerPeer(request: ProviderRequest): ChatPeerRef {
  return {
    id: request.customerId,
    name: request.customerName,
    phone: request.customerPhone,
    // Customers aren't ID-checked, so no badge.
    verified: false,
  };
}

/** "Anil Sharma" -> "Anil", for buttons like "Chat with Anil". */
export function firstName(name: string): string {
  return name.trim().split(/\s+/)[0] ?? name;
}
