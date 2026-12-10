# Patrol2026Addon - Minecraft Bedrock Vehicle Add-on

A Minecraft Bedrock Edition add-on that adds a realistic, non-blocky Nissan Patrol 2026 SUV to your worlds. The vehicle features a script-driven automatic gearbox with gears P, R, N and D1-D6, a visible gear shifter with shift up and shift down animations, six seats for a driver and five passengers, and full open and close animations for all four doors, the hood and the trunk. Wheels spin while driving, the car is controlled with the included Patrol Key item, and the driver steers simply by looking in the direction they want to go.

## Install

1. Download the latest release and open the `.mcaddon` file on any device running Minecraft Bedrock Edition. Both the behavior pack and the resource pack import automatically.
2. Create or edit a world and activate both "Nissan Patrol 2026" packs (behavior and resources) in the world settings.
3. Enable the "Beta APIs" experiment for the world, since the gear shifting and driving logic uses the Script API.

## Use

1. Get the Patrol Key item from the creative inventory or run `/give @s patrol:car_key`.
2. Summon the car from the spawn egg or run `/summon patrol:nissan_patrol_2026`.
3. Hold the Patrol Key and interact with the car to shift the gear up (P -> R -> N -> D1 through D6). Sneak and interact to shift down. The current gear appears in the action bar and the shifter animates on each shift.
4. Right-click (or tap) the car without the key to open or close the nearest door based on where you are looking. Sneak and interact without the key to open or close the hood. Interact while facing the rear to open or close the trunk.
5. Sit in the driver seat and look where you want to go. The car accelerates in the direction of your view, with speed depending on the selected gear. Reverse gear (R) drives backwards.
6. The wheels rotate while the car is moving, and collisions with other entities deal small impact damage.

## Notes

- The texture PNG files must be present in the resource pack; without them placeholder colors are shown.
- Both packs are required together, and the Beta APIs experiment must remain enabled.

---

More Minecraft Bedrock add-on projects by EnderDevelopment: https://github.com/EnderDevelopment

Project page: https://dash.enderdevelopment.com/community/a2d4b620-f35a-4c16-be3f-c2d19c084e4d?utm_source=github&utm_medium=readme&utm_campaign=auto_publish&utm_content=a2d4b620-f35a-4c16-be3f-c2d19c084e4d
