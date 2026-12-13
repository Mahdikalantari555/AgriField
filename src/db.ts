import Dexie, { type EntityTable } from "dexie";
import type { Observation } from "./types";

class AgriFieldDatabase extends Dexie {
  observations!: EntityTable<Observation, "id">;

  constructor() {
    super("agrifield-local");
    this.version(1).stores({
      observations: "id, timestamp, observation_type, severity"
    });
  }
}

export const db = new AgriFieldDatabase();
