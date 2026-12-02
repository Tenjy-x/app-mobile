import { lire , ecrire } from '@/services/stockage';

import { ref, watch } from 'vue';
const platfav = ref<number[]>([]);

export function estFavori(platId:number) :boolean{
    return platfav.value.includes(platId);
}

function estTableauDeNombre(x: unknown) : x is number[] { 
    return (
        Array.isArray(x) &&
        x.filter((v) => typeof v === 'number').length === x.length
    );
}

export async function restaurerFavoris(): Promise<void> {
    platfav.value = await lire('favori' , platfav.value , estTableauDeNombre);
    watch(platfav , (newligne) => {
        ecrire('favori' , newligne)
    } , {deep:true})
}

export async function basculer(platId: number): Promise<void> {
    if(estFavori(platId)) {
        platfav.value = platfav.value.filter((id) => id !== platId);
    }else {
        platfav.value = [...platfav.value , platId];
    }
    await ecrire('favori' , platfav.value);
}