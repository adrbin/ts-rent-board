import React, { useEffect, useState } from 'react';
import { apiService } from '../services/api';
import { ApartmentListing } from '@rent-board/shared';
import ApartmentCard from '../components/ui/ApartmentCard';

export const ListingsPage: React.FC = () => {
    const [listings, setListings] = useState<ApartmentListing[]>([]);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        const fetch = async () => {
            setLoading(true);
            try {
                const res = await apiService.get('/apartments/search');
                // Backend returns { data: { listings, total } }
                const payload = res.data?.data as { listings?: ApartmentListing[]; total?: number } | undefined;
                if (payload && payload.listings) setListings(payload.listings);
            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        };

        fetch();
    }, []);

    return (
        <div className="max-w-6xl mx-auto py-12 px-4">
            <h1 className="text-3xl font-bold mb-6">Apartment Listings</h1>
            {loading ? (
                <p>Loading...</p>
            ) : listings.length === 0 ? (
                <p>No listings available</p>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {listings.map(listing => (
                        <ApartmentCard key={listing.id} listing={listing} />
                    ))}
                </div>
            )}
        </div>
    );
};
