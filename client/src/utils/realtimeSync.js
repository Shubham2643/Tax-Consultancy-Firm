export const SOCKET_SYNC_EVENT = 'sca:socket';

/**
 * Forward a Socket.io event to mounted views without creating duplicate connections.
 */
export const dispatchSocketSync = (event, payload) => {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent(SOCKET_SYNC_EVENT, { detail: { event, payload } }));
};

/**
 * Subscribe a component to forwarded Socket.io events and return an unsubscribe callback.
 */
export const subscribeSocketSync = (onEvent) => {
  if (typeof window === 'undefined') return () => {};
  const listener = (e) => {
    const detail = e?.detail;
    if (detail?.event) {
      onEvent(detail.event, detail.payload);
    }
  };
  window.addEventListener(SOCKET_SYNC_EVENT, listener);
  return () => window.removeEventListener(SOCKET_SYNC_EVENT, listener);
};

/**
 * Insert or update a MongoDB record by `_id`, preserving populated sub-objects if incoming fields are raw IDs.
 */
export const upsertRecord = (list, incoming, { prepend = true } = {}) => {
  if (!incoming || !incoming._id) return list;
  const incomingId = String(incoming._id);
  const idx = list.findIndex((item) => String(item._id) === incomingId);

  if (idx === -1) {
    return prepend ? [incoming, ...list] : list;
  }

  const existing = list[idx];
  const merged = { ...existing, ...incoming };
  if (existing.userId && typeof existing.userId === 'object' && typeof incoming.userId === 'string') {
    merged.userId = existing.userId;
  }
  if (existing.client && typeof existing.client === 'object' && typeof incoming.client === 'string') {
    merged.client = existing.client;
  }

  const next = [...list];
  next[idx] = merged;
  return next;
};

/**
 * Append a discussion comment to a matching inquiry unless already present.
 */
export const appendUniqueComment = (inquiries, inquiryId, comment) => {
  if (!inquiryId || !comment) return inquiries;
  const targetId = String(inquiryId);

  return inquiries.map((inq) => {
    if (String(inq._id) !== targetId) return inq;
    const prevComments = inq.comments || [];
    const alreadyExists = prevComments.some((c) => {
      if (comment._id && c._id && String(c._id) === String(comment._id)) return true;
      return (
        c.senderRole === comment.senderRole &&
        c.text === comment.text &&
        Math.abs(new Date(c.createdAt).getTime() - new Date(comment.createdAt).getTime()) < 5000
      );
    });
    if (alreadyExists) return inq;
    return { ...inq, comments: [...prevComments, comment] };
  });
};
