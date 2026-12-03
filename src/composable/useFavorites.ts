import { ref } from 'vue';
import { getMyFavoriteIds, toggleFavorite } from '@/services/favorites';
import type { Listing } from '@/types/vinted';

const favoriteIds = ref<Set<string>>(new Set());
const loading = ref(false);

export function useFavorites() {
    async function loadFavorites(): Promise<void> {
        loading.value = true;
        try {
            favoriteIds.value = await getMyFavoriteIds();
        } catch{
            favoriteIds.value = new Set();
        }finally{
            loading.value = false;
        }
    }

    function isFavorite(id: string): boolean{
        return favoriteIds.value.has(id);
    }

    async function toggle(article: Pick<Listing, 'id' | 'title' | 'price' | 'imageUrl' | 'sellerName' | 'sellerId'>): Promise<void>{
        const was = isFavorite(article.id);
        await toggleFavorite(article,was);
        const next =  new Set(favoriteIds.value);
        if (was) {
            next.delete(article.id);
        }else{
            next.add(article.id);
        }
        favoriteIds.value = next;
    }
    return { favoriteIds, loading, loadFavorites, isFavorite , toggle};
}

