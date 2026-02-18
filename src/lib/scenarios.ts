import { Scenario, CalculatorInputs } from "@/types/calculator";

const STORAGE_KEY = "quota-re-scenarios";

export function loadScenarios(): Scenario[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveScenario(name: string, inputs: CalculatorInputs): Scenario {
  const scenarios = loadScenarios();
  const scenario: Scenario = {
    id: crypto.randomUUID(),
    name,
    createdAt: new Date().toISOString(),
    inputs,
  };
  scenarios.push(scenario);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(scenarios));
  return scenario;
}

export function deleteScenario(id: string): void {
  const scenarios = loadScenarios().filter((s) => s.id !== id);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(scenarios));
}

export function updateScenario(id: string, inputs: CalculatorInputs): void {
  const scenarios = loadScenarios();
  const idx = scenarios.findIndex((s) => s.id === id);
  if (idx !== -1) {
    scenarios[idx].inputs = inputs;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(scenarios));
  }
}
