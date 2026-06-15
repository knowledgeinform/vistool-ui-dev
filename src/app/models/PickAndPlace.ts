import {LoadingPriorities} from "./loading-priorities";

interface PickAndPlaceDTO {
    pickAndPlaceBool: boolean | null;
    loadingPriorities: LoadingPriorities | null;
    sizeAndMagazines: string | null;
    pickAndPlaceNotes: string | null;
    targetStartDate: Date;
}
export class PickAndPlace implements PickAndPlaceDTO {
    pickAndPlaceBool: boolean;
    loadingPriorities: LoadingPriorities;
    sizeAndMagazines: string;
    pickAndPlaceNotes: string;
    targetStartDate: Date;
}


