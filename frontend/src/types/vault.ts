export interface VaultItem {
id: string | number;
url: string;
description?: string | null;
tags?: string[];
isTemporary?: boolean;
}

export interface VaultItemUpdate {
description?: string;
tags?: string[];
}

export interface UserProfile {
display_name?: string;
avatar_url?: string;
}

export interface CommunityPost {
id: string | number;
user_id: string;
url: string;
caption?: string;
display_name?: string;
avatar_url?: string;
}

export interface WeatherAdvice {
city: string;
temperature: number;
condition: string;
advice: string;
editorialNote?: string;
suggestedTag?: string;
}

export type ActiveTab = 'vault' | 'community' | 'recommendations' | 'settings';
