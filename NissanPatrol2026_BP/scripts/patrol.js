// Nissan Patrol 2026 - gear shifting, seating and animation logic
import { world, system, EntityDamageCause } from "@minecraft/server";

const CAR_ID = "patrol:nissan_patrol_2026";
const KEY_ID = "patrol:car_key";

const GEARS = ["P", "R", "N", "D1", "D2", "D3", "D4", "D5", "D6"];
const GEAR_PROPERTY = "patrol:gear";

const SPEEDS = {
  "R": -0.30,
  "D1": 0.10,
  "D2": 0.18,
  "D3": 0.26,
  "D4": 0.34,
  "D5": 0.42,
  "D6": 0.50
};

function getGear(car) {
  try {
    return car.getProperty(GEAR_PROPERTY)?.value ?? "P";
  } catch {
    return "P";
  }
}

function setGear(car, gear) {
  try {
    car.setProperty(GEAR_PROPERTY, gear);
  } catch { }
}

// Gear shifting by car number plate interaction on the car itself with a key in hand:
// sneak + interact = shift down, normal interact with key = shift up
world.beforeEvents.playerInteractWithEntity.subscribe((ev) => {
  const { player, target } = ev;
  if (target.typeId !== CAR_ID) return;

  const item = player.getComponent("minecraft:equippable")?.getEquipment("Mainhand");
  const isKey = item?.typeId === KEY_ID;

  if (isKey && player.isSneaking) {
    ev.cancel = true;
    const gear = getGear(target);
    const index = GEARS.indexOf(gear);
    if (index > 0) {
      const newGear = GEARS[index - 1];
      system.run(() => {
        setGear(target, newGear);
        if (newGear !== "P" && newGear !== "N") {
          target.playAnimation("animation.patrol.shift_down", { blendOutTime: 0.4 });
        }
        player.onScreenDisplay.setActionBar(`Gear: ${newGear}`);
      });
    } else {
      system.run(() => player.onScreenDisplay.setActionBar(`Gear: ${GEARS[0]}`));
    }
  } else if (isKey) {
    ev.cancel = true;
    const gear = getGear(target);
    const index = GEARS.indexOf(gear);
    if (index < GEARS.length - 1) {
      const newGear = GEARS[index + 1];
      system.run(() => {
        setGear(target, newGear);
        if (newGear !== "P" && newGear !== "N") {
          target.playAnimation("animation.patrol.shift_up", { blendOutTime: 0.4 });
        }
        player.onScreenDisplay.setActionBar(`Gear: ${newGear}`);
      });
    } else {
      system.run(() => player.onScreenDisplay.setActionBar(`Gear: ${GEARS[GEARS.length - 1]}`));
    }
  }
});

// Door / hood / trunk open-close toggling.
// Value 0 = closed, 1 = opening (open animation), 2 = open, 3 = closing (close animation).
// While opening/closing the value passes through the controller, which plays the animation.
const PARTS = [
  "patrol:door_front_left",
  "patrol:door_front_right",
  "patrol:door_rear_left",
  "patrol:door_rear_right",
  "patrol:hood",
  "patrol:trunk"
];

function getPart(car, prop) {
  try { return car.getProperty(prop)?.value ?? 0; } catch { return 0; }
}

system.runInterval(() => {
  for (const car of world.getDimension("overworld").getEntities({ type: CAR_ID })) {
    for (const prop of PARTS) {
      const v = getPart(car, prop);
      if (v === 1 || v === 3) {
        try { car.setProperty(prop, v === 1 ? 2 : 0); } catch { }
      }
    }
  }
}, 14); // matches the 0.7s door / 0.8s hood-trunk animation length

// Toggle: crouch + interact = hood or trunk, otherwise the nearest door
function togglePart(car, prop) {
  const v = getPart(car, prop);
  if (v === 0) {
    try { car.setProperty(prop, 1); } catch { } // triggers open animation
  } else if (v === 2) {
    try { car.setProperty(prop, 3); } catch { } // triggers close animation
  }
}

world.beforeEvents.playerInteractWithEntity.subscribe((ev) => {
  const { player, target } = ev;
  if (target.typeId !== CAR_ID) return;
  const item = player.getComponent("minecraft:equippable")?.getEquipment("Mainhand");
  if (item?.typeId === KEY_ID) return; // key shifts gears, handled above

  ev.cancel = true;
  system.run(() => {
    // open the closest closed part by looking direction
    const yaw = player.getRotation().y;
    const facing = ((yaw % 360) + 360) % 360;
    let prop;
    if (player.isSneaking) {
      prop = "patrol:hood";
    } else if (facing > 315 || facing <= 45) {
      prop = "patrol:trunk";
    } else if (facing > 45 && facing <= 135) {
      prop = "patrol:door_front_left";
    } else if (facing > 135 && facing <= 225) {
      prop = "patrol:door_front_right";
    } else {
      prop = "patrol:door_rear_left";
    }
    togglePart(target, prop);
  });
});

// Drive the car: only the driver moves the car by his view direction
system.runInterval(() => {
  for (const car of world.getDimension("overworld").getEntities({ type: CAR_ID })) {
    const riders = car.getPassengers();
    if (riders.length === 0) continue;

    const driver = car.getComponent("minecraft:riding")?.driver ?? riders[0];
    const gear = getGear(car);
    const speed = SPEEDS[gear];
    if (!speed) continue;

    const driverEntity = driver;
    const loc = car.location;
    const dir = driverEntity.getRotation();
    const yawRad = (dir.y * Math.PI) / 180;
    const pitchRad = (dir.x * Math.PI) / 180;
    const horizontal = Math.sqrt(Math.max(0, 1 - pitchRad * pitchRad));

    const dx = -Math.sin(yawRad) * horizontal * speed;
    const dz = Math.cos(yawRad) * horizontal * speed;
    const dy = Math.min(0.4, Math.max(-0.6, -pitchRad * speed));

    try {
      car.applyImpulse({ x: dx, y: dy, z: dz });
    } catch { }
  }
}, 4);

// Crash damage: heavy impact hurts the driver
world.afterEvents.entityHitEntity.subscribe((ev) => {
  if (ev.damagingEntity.typeId === CAR_ID) {
    ev.hitEntity.applyDamage(2, { cause: EntityDamageCause.entityAttack });
  }
});
