interface ProductionPlanningDTO {
    productionPlanning: boolean | null;
    productionPlanningNotes: string | null;
    actionItems: string | null;
}

export class ProductionPlanning implements ProductionPlanningDTO {
    productionPlanning: boolean;
    productionPlanningNotes: string;
    actionItems: string;
}

