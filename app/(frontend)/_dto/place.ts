export interface intialPlace {
    name?: string;
    logoUrl?: string;
    description?: string;
    address?: string;
    location?: string;
    images?: string[];
    tags?: string[];
    embbeddings?: number[][];
}

export interface place extends intialPlace {
    _id: string;
    createdAt: Date;
    updatedAt: Date;
}


export interface placeImage {
    addLogo?: File | string;
    addImage?: File | string;
    deleteImage?: string;
}
