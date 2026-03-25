import { useState, useCallback } from 'react';
import { MOCK_INVITATIONS, CURRENT_USER } from '../data/mockData';

export function useInvitations() {
    const [invitations, setInvitations] = useState(
        MOCK_INVITATIONS.filter((inv) => inv.userId === CURRENT_USER.id)
    );

    const addInvitation = useCallback((invitation) => {
        const newInv = {
            ...invitation,
            id: `inv_${Date.now()}`,
            userId: CURRENT_USER.id,
            status: 'active',
            views: 0,
            rsvpYes: 0,
            rsvpNo: 0,
            createdAt: new Date().toISOString().split('T')[0],
        };
        setInvitations((prev) => [newInv, ...prev]);
        return newInv;
    }, []);

    const updateInvitation = useCallback((id, updates) => {
        setInvitations((prev) =>
            prev.map((inv) => (inv.id === id ? { ...inv, ...updates } : inv))
        );
    }, []);

    const deleteInvitation = useCallback((id) => {
        setInvitations((prev) => prev.filter((inv) => inv.id !== id));
    }, []);

    const getInvitationBySlug = useCallback(
        (slug) => invitations.find((inv) => inv.slug === slug),
        [invitations]
    );

    return {
        invitations,
        addInvitation,
        updateInvitation,
        deleteInvitation,
        getInvitationBySlug,
    };
}
