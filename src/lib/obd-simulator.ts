// Simulated OBD-II diagnostic scan. Returns a small random set of DTCs
// drawn from a curated list of common codes with plain-English meanings.

export interface DtcCode {
  code: string;
  meaning: string;
  severity: "low" | "medium" | "high";
  system: string;
}

const CODE_LIBRARY: DtcCode[] = [
  { code: "P0171", meaning: "System Too Lean (Bank 1) — engine running with too much air / not enough fuel.", severity: "medium", system: "Fuel & Air" },
  { code: "P0300", meaning: "Random/Multiple Cylinder Misfire Detected.", severity: "high", system: "Ignition" },
  { code: "P0301", meaning: "Cylinder 1 Misfire Detected.", severity: "high", system: "Ignition" },
  { code: "P0420", meaning: "Catalyst System Efficiency Below Threshold (Bank 1) — likely catalytic converter.", severity: "medium", system: "Emissions" },
  { code: "P0455", meaning: "Evaporative Emission System Leak Detected (large leak) — often a loose fuel cap.", severity: "low", system: "Emissions" },
  { code: "P0128", meaning: "Coolant Thermostat Temperature Below Regulating Temperature.", severity: "medium", system: "Cooling" },
  { code: "P0442", meaning: "EVAP System Small Leak Detected.", severity: "low", system: "Emissions" },
  { code: "P0507", meaning: "Idle Air Control System RPM Higher Than Expected.", severity: "low", system: "Fuel & Air" },
  { code: "P0606", meaning: "ECM/PCM Processor Fault — control module issue.", severity: "high", system: "Electrical" },
  { code: "C1201", meaning: "ABS Control System Malfunction.", severity: "high", system: "Brakes" },
  { code: "B1318", meaning: "Battery Voltage Low.", severity: "medium", system: "Electrical" },
  { code: "U0100", meaning: "Lost Communication With ECM/PCM.", severity: "high", system: "Electrical" },
  { code: "P0401", meaning: "Exhaust Gas Recirculation Flow Insufficient Detected.", severity: "medium", system: "Emissions" },
  { code: "P0700", meaning: "Transmission Control System Malfunction.", severity: "high", system: "Transmission" },
];

export async function runSimulatedScan(): Promise<DtcCode[]> {
  // Simulate scan time
  await new Promise((r) => setTimeout(r, 1800));
  // Pick 0–4 random distinct codes
  const count = Math.floor(Math.random() * 5);
  const shuffled = [...CODE_LIBRARY].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, count);
}
