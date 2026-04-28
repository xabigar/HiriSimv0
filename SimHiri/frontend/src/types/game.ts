/* =============================================
   TypeScript Type Definitions — SimHiri
   Based on SPECS.md §1
   ============================================= */

// ── Primitives ────────────────────────────────

export interface Position { x: number; y: number; }
export interface Size { w: number; h: number; }
export interface GameDate { year: number; month: number; }

// ── Map & Terrain (SPECS §1.2) ────────────────

export type TerrainType = 'grass' | 'water' | 'forest' | 'rock' | 'sand';

export type ZoneType =
  | 'residential_light' | 'residential_dense'
  | 'commercial_light'  | 'commercial_dense'
  | 'industrial_light'  | 'industrial_dense';

export type BuildingType =
  | 'coal_power' | 'hydro_power' | 'oil_power' | 'gas_power' | 'nuclear_power'
  | 'wind_power' | 'solar_power' | 'microwave_power' | 'fusion_power'
  | 'police_station' | 'fire_station' | 'hospital' | 'prison'
  | 'school' | 'college' | 'library' | 'museum'
  | 'bus_depot' | 'rail_station' | 'subway_station' | 'airport' | 'seaport'
  | 'water_pump' | 'water_treatment';

export type InfraType =
  | 'road' | 'highway' | 'highway_ramp'
  | 'power_line' | 'rail'
  | 'water_pipe' | 'subway_tunnel';

export type OverlayType =
  | 'crime' | 'pollution_air' | 'pollution_water' | 'land_value'
  | 'traffic' | 'power' | 'water' | 'fire_coverage' | 'police_coverage';

export type ToolType = ZoneType | BuildingType | InfraType | 'demolish' | 'manual_disaster';

export type AITurnSpeed = 'normal' | 'fast' | 'instant';

// ── Tile (SPECS §1.2) ─────────────────────────

export interface Tile {
  x: number;
  y: number;
  elevation: number;
  terrain_type: TerrainType;
  zone: Zone | null;
  building: Building | null;
  infrastructure: InfraType[];
  tree: boolean;
  powered: boolean;
  watered: boolean;
  road_access: boolean;
  pollution_air: number;
  pollution_water: number;
  crime: number;
  land_value: number;
}

export interface GameMap {
  size: { width: number; height: number };
  tiles: Tile[][];
  water_level: number;
}

// ── Zone (SPECS §1.3) ─────────────────────────

export interface Zone {
  id: string;
  type: ZoneType;
  position: Position;
  size: Size;
  development_level: 0 | 1 | 2 | 3;
  powered: boolean;
  watered: boolean;
  road_access: boolean;
  abandoned: boolean;
  population: number;
  built_year: number;
  built_month: number;
}

// ── Building (SPECS §1.4) ─────────────────────

export interface Building {
  id: string;
  type: BuildingType;
  position: Position;
  size: Size;
  built_year: number;
  built_month: number;
  age_months: number;
  powered: boolean;
  funding_pct: number;
  active: boolean;
}

// ── Infrastructure (SPECS §1.5) ───────────────

export interface InfraSegment {
  from: Position;
  to: Position;
}

export interface Infrastructure {
  type: InfraType;
  segments: InfraSegment[];
}

// ── Budget (SPECS §1.6) ───────────────────────

export interface TaxRates {
  residential: number; // 0-20, default 7
  commercial:  number;
  industrial:  number;
}

export interface Funding {
  transportation: number; // 0-120, default 100
  police:         number;
  fire:           number;
  health:         number;
  education:      number;
}

export interface Bond {
  id:               string;
  amount:           number;
  interest_rate:    number; // 20
  months_remaining: number; // 240
  monthly_payment:  number;
}

export interface Budget {
  tax_rates:           TaxRates;
  funding:             Funding;
  bonds:               Bond[];
  last_year_income:    number;
  last_year_expenses:  number;
  monthly_income:      number;
  monthly_expenses:    number;
}

// ── Ordinance (SPECS §1.7) ────────────────────

export interface OrdinanceEffects {
  crime_modifier:               number;
  pollution_modifier:           number;
  health_modifier:              number;
  education_modifier:           number;
  commercial_demand_modifier:   number;
  residential_demand_modifier:  number;
  industrial_demand_modifier:   number;
}

export interface Ordinance {
  id:          string;
  name:        string;
  annual_cost: number;
  active:      boolean;
  effects:     OrdinanceEffects;
}

// ── Disaster (SPECS §1.8) — Taldea 1 module ──

export type DisasterType =
  | 'fire' | 'flood' | 'tornado' | 'earthquake'
  | 'riot' | 'nuclear_meltdown' | 'monster'
  | 'ufo' | 'volcano' | 'meteor';

export interface Disaster {
  id:          string;
  type:        DisasterType;
  position:    Position;
  radius:      number;
  damage_level: number;
  game_date:   GameDate;
  source:      'random' | 'cheat' | 'attack';
  target_city: 'player' | 'ai';
}

export interface DamageReport {
  buildings_damaged:    number;
  zones_damaged:        number;
  infrastructure_damaged: number;
  estimated_repair_cost: number;
}

export interface DisasterHistoryEntry {
  type:           DisasterType;
  date:           GameDate;
  source:         string;
  damage_level:   number;
  affected_tiles: number;
}

// ── City (SPECS §1.9) ─────────────────────────

export interface CityMetrics {
  eq:              number;
  hq:              number;
  crime_rate:      number;
  pollution_air:   number;
  pollution_water: number;
  land_value_avg:  number;
  approval:        number;
  unemployment:    number;
  traffic_avg:     number;
  rci_demand:      { r: number; c: number; i: number };
  composite_score: number;
}

export interface CityInfrastructure {
  roads:       InfraSegment[];
  highways:    InfraSegment[];
  power_lines: InfraSegment[];
  rail:        InfraSegment[];
  water_pipes: InfraSegment[];
  subway:      InfraSegment[];
}

export interface CityState {
  name:           string;
  owner:          'player' | 'ai';
  population:     number;
  treasury:       number;
  months_bankrupt: number;
  zones:          Zone[];
  buildings:      Building[];
  infrastructure: CityInfrastructure;
  budget:         Budget;
  ordinances:     string[];
  metrics:        CityMetrics;
  power_grid:     { total_capacity_mw: number; total_demand_mw: number; coverage_pct: number };
  water_system:   { total_capacity: number; total_demand: number; coverage_pct: number };
  rci_demand:     { residential: number; commercial: number; industrial: number };
  approval_rating: number;
  score:          number;
  last_attack_month?: GameDate;
  last_actions?:  string[];
  reasoning?:     string;
  id?:            string;
}

// ── GameState (SPECS §1.10) ───────────────────

export type AIPersonality = 'expansionist' | 'ecologist' | 'industrialist' | 'balanced' | 'tax_collector';
export type Difficulty     = 'easy' | 'medium' | 'hard';
export type VictoryStatus  =
  | 'ongoing' | 'player_population' | 'player_score' | 'player_rival_bankrupt'
  | 'ai_population' | 'ai_score' | 'player_bankrupt' | 'player_arkology_exodus';

export interface GameState {
  _id:               string;
  user_id:           string;
  name:              string;
  scenario_id:       string;
  created_at:        string;
  last_saved:        string;
  is_autosave:       boolean;
  current_date:      GameDate;
  current_player:    'player' | 'ai';
  difficulty:        Difficulty;
  disasters_enabled: boolean;
  player_city:       CityState;
  ai_city:           CityState;
  rival_cities?:     CityState[];   // alias for multi-city support
  ai_personality:    AIPersonality;
  map:               GameMap;
  score:             number;
  disaster_attacks: {
    player_attacks_used:     number;
    ai_attacks_used:         number;
    last_player_attack_date: GameDate | null;
    last_ai_attack_date:     GameDate | null;
  };
  cheats_used:    string[];
  victory_status: VictoryStatus;
  ai_context?: { conversation_history: object[]; strategy_notes: string };
}

// ── Game list (SPECS §2.2) ────────────────────

export interface GameSummary {
  id:               string;
  name:             string;
  scenario_id:      string;
  current_date:     GameDate;
  player_city_name: string;
  player_population: number;
  ai_city_name:     string;
  ai_population:    number;
  victory_status:   string;
  last_saved:       string;
  is_autosave:      boolean;
}

// ── Scenario (SPECS §1.11) ────────────────────

export interface Scenario {
  id:                 string;
  _id?:               string;
  name:               string;
  description:        string;
  difficulty_options: Difficulty[];
  starting_year:      number;
  starting_funds:     { easy: number; medium: number; hard: number };
  map_size:           { width: number; height: number };
  special_features:   string[];
}

// ── AI actions & endMonth ─────────────────────

export interface AIAction {
  type:   string;
  params: Record<string, unknown>;
}

export interface EndMonthResult {
  success:    boolean;
  new_date:   GameDate;
  player_simulation: {
    population_change:  number;
    treasury_change:    number;
    zones_developed:    number;
    zones_abandoned:    number;
    new_power_capacity: number;
    events:             string[];
  };
  ai_turn: {
    actions:    AIAction[];
    reasoning:  string;
    simulation: { population_change: number; treasury_change: number };
  };
  game_state:    GameState;
  victory_check: { status: string; winner: string | null; reason: string | null };
}

// ── Overlays ──────────────────────────────────

export interface OverlayData {
  overlay_type: OverlayType;
  data:         number[][];
  min_value:    number;
  max_value:    number;
}

// ── User ──────────────────────────────────────

export interface User {
  id:          string;
  username:    string;
  email:       string;
  created_at:  string;
  games_count: number;
}
