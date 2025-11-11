import React from 'react';
import { ApartmentListing } from '@rent-board/shared';

const ApartmentCard: React.FC<{ listing: ApartmentListing }> = ({ listing }) => {
    return (
        <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-xl font-semibold mb-2">{listing.title}</h3>
            <p className="text-gray-600 mb-4">{listing.description}</p>
            <div className="flex items-center justify-between">
                <div>
                    <p className="text-lg font-bold">${listing.price}</p>
                    <p className="text-sm text-gray-500">{listing.location.city}</p>
                </div>
                <div>
                    <button className="px-4 py-2 bg-primary-600 text-white rounded">View</button>
                </div>
            </div>
        </div>
    );
};

export default ApartmentCard;
