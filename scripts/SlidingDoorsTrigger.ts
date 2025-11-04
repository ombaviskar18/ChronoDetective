import { CodeBlockEvents, Component, Player, PropTypes, Vec3, Quaternion, Entity } from "horizon/core";
// import { arrayUtils } from "UtilArray_Func";
// import { overTime } from "UtilMotionOverTime_Func";


class DoorsTrigger extends Component<typeof DoorsTrigger> {
  static propsDefinition = {
    slidingDoorLeft: { type: PropTypes.Entity },
    slidingDoorRight: { type: PropTypes.Entity },
    destPosRight: { type: PropTypes.Entity },
    destPosLeft: { type: PropTypes.Entity },
    moveDurationMs: { type: PropTypes.Number, default: 5000 },
  };

  orgPosLeft = Vec3.zero;
  orgPosRight = Vec3.zero;
  destPosLeft = Vec3.zero;
  destPosRight = Vec3.zero;

  playersInMe: Player[] = [];

  preStart() {
    this.connectCodeBlockEvent(this.entity, CodeBlockEvents.OnPlayerEnterTrigger, this.playerEnterTrigger.bind(this));
    this.connectCodeBlockEvent(this.entity, CodeBlockEvents.OnPlayerExitTrigger, this.playerExitTrigger.bind(this));

    this.connectCodeBlockEvent(this.entity, CodeBlockEvents.OnPlayerExitWorld, this.playerExitWorld.bind(this));
  }

  start() {
    this.orgPosLeft = this.props.slidingDoorLeft?.position.get() ?? Vec3.zero;
    this.destPosLeft = this.props.destPosLeft?.position.get() ?? Vec3.zero;

    this.orgPosRight = this.props.slidingDoorRight?.position.get() ?? Vec3.zero;
    this.destPosRight = this.props.destPosRight?.position.get() ?? Vec3.zero;
  }

  playerEnterTrigger(player: Player) {
    if (!this.playersInMe.includes(player)) {
      this.playersInMe.push(player);
    }

    if (this.props.slidingDoorLeft && this.props.slidingDoorRight && this.playersInMe.length === 1) {
      overTime.moveTo.start(this.props.slidingDoorLeft, this.destPosLeft, this.props.moveDurationMs);
      overTime.moveTo.start(this.props.slidingDoorRight, this.destPosRight, this.props.moveDurationMs);
    }
  }

  playerExitTrigger(player: Player) {
    if (this.playersInMe.includes(player)) {
      arrayUtils.removeItemFromArray(this.playersInMe, player);
    }

    if (this.props.slidingDoorLeft && this.props.slidingDoorRight && this.playersInMe.length === 0) {
      overTime.moveTo.start(this.props.slidingDoorLeft, this.orgPosLeft, this.props.moveDurationMs);
      overTime.moveTo.start(this.props.slidingDoorRight, this.orgPosRight, this.props.moveDurationMs);
    }
  }

  playerExitWorld(player: Player) {
    if (this.playersInMe.includes(player)) {
      this.playerExitTrigger(player);
    }
  }
}

export const arrayUtils = {
  removeItemFromArray,
  removeItemAtIndexFromArray,
  getRandomItemFromArray,
  removeItemsFromArray,
  shuffleArray,
  shuffleArrayInPlace,
}

function removeItemFromArray<t>(array: t[], item: t) {
  const itemIndex = array.indexOf(item);

  if (itemIndex >= 0) {
    array.splice(itemIndex, 1);
  }
}

function removeItemAtIndexFromArray<t>(array: t[], index: number) {
  if (index >= 0 && index < array.length) {
    array.splice(index, 1);
  }
}

function getRandomItemFromArray<t>(array: readonly t[]): t | undefined {
  if (array.length > 0) {
    const randomIndex = Math.floor(array.length * Math.random());

    return array[randomIndex];
  }
  else {
    return undefined;
  }
}

function removeItemsFromArray<t>(arrayToRemoveFrom: t[], arrayOfItemsToRemove: t[]) {
  arrayOfItemsToRemove.forEach((item) => {
    removeItemFromArray(arrayToRemoveFrom, item);
  });
}

/**
 * Randomly shuffle items from a given array, returned in a new array. Code courtesy of WaffleCopters, via "Fisher-Yates (Knuth) Shuffle Algorithm"
 * @param array to shuffle
 * @returns a new shuffled array
 */
function shuffleArray<T>(array: T[]): T[] {
  return shuffleArrayInPlace([...array]);
}


/**
 * Randomly shuffle items inside a given array. Code courtesy of WaffleCopters, via "Fisher-Yates (Knuth) Shuffle Algorithm"
 * @param array to shuffle
 * @returns the original array
 */
function shuffleArrayInPlace<T>(array: T[]): T[] {
  for (let i = array.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));

    [array[i], array[j]] = [array[j], array[i]];
  }

  return array;
}

let id = 0;
const scalingEntities: EntityInMotion[] = [];
const movingEntities: EntityInMotion[] = [];
const rotatingEntities: EntityInMotion[] = [];


export const overTime = {
  scaleTo: {
    /**
     * Start a scaling motion on an entity (cancels any previous scaling applied to the entity)
     * @param entity Entity to affect
     * @param scaleTo End scale
     * @param durationMs Time in Ms to reach the scaleTo
     * @returns `number` ID that can be used to cancel this scaleTo
     */
    start: addScalingEntity,

    /**
     * Cancel an object that is currently scaling
     * @param identifier Either the number ID assigned when scaleTo was started, or the entity that is scaling
     */
    cancel: cancelScalingEntity,

    /**
     * @returns an array of all currently scaling `EntityInMotion` 
     */
    getAll: getScalingEntities,
  },

  moveTo: {
    /**
     * Start moving an entity (cancels any previous moveTo applied to the entity)
     * @param entity Entity to affect
     * @param moveTo End position
     * @param durationMs Time in Ms to reach the moveTo
     * @returns `number` ID that can be used to cancel this moveTo
     */
    start: addMovingEntity,

    /**
     * Cancel an object that is currently moving
     * @param identifier Either the number ID assigned when moveTo was started, or the entity that is moving
     */
    cancel: cancelMovingEntity,

    /**
     * @returns an array of all currently moving `EntityInMotion` 
     */
    getAll: getMovingEntities,
  },

  rotateTo: {
    /**
     * Start rotating an entity (cancels any previous rotation applied to the entity)
     * @param entity Entity to affect
     * @param rotateTo End rotation
     * @param durationMs Time in Ms to reach the rotateTo
     * @returns `number` ID that can be used to cancel this rotateTo
     */
    start: addRotatingEntity,

    /**
     * Cancel an object that is currently rotating
     * @param identifier Either the number ID assigned when rotateTo was started, or the entity that is rotating
     */
    cancel: cancelRotatingEntity,

    /**
     * @returns an array of all currently rotating `EntityInMotion` 
     */
    getAll: getRotatingEntities,
  },
}


/* Scale To Over Time */

function getScalingEntities(): EntityInMotion[] {
  return scalingEntities;
}

function addScalingEntity(entity: Entity, scaleTo: Vec3, durationMs: number): number {
  cancelScalingEntity(entity);

  id++;

  addEntityInMotionToArray(entity, entity.scale.get(), scaleTo, durationMs, id, scalingEntities);

  return id;
}

function cancelScalingEntity(identifier: number | Entity) {
  cancelFromArray(identifier, scalingEntities);
}


/* Move To Over Time */

function getMovingEntities(): EntityInMotion[] {
  return movingEntities;
}

function addMovingEntity(entity: Entity, moveTo: Vec3, durationMs: number): number {
  cancelMovingEntity(entity);

  id++;

  addEntityInMotionToArray(entity, entity.position.get(), moveTo, durationMs, id, movingEntities);

  return id;
}

function cancelMovingEntity(identifier: number | Entity) {
  cancelFromArray(identifier, movingEntities);
}


/* Rotate To Over Time */

function getRotatingEntities(): EntityInMotion[] {
  return rotatingEntities;
}

function addRotatingEntity(entity: Entity, rotateTo: Quaternion, durationMs: number): number {
  cancelRotatingEntity(entity);

  id++;

  addEntityInMotionToArray(entity, entity.rotation.get(), rotateTo, durationMs, id, rotatingEntities);

  return id;
}

function cancelRotatingEntity(identifier: number | Entity) {
  cancelFromArray(identifier, rotatingEntities);
}


/* Helper Functions */

function cancelFromArray(identifier: number | Entity, array: EntityInMotion[]) {
  let cancelIndex = -1;

  array.forEach((entityInMotion, index) => {
    if (entityInMotion.id === identifier || entityInMotion.entity === identifier) {
      cancelIndex = index;
    }
  });

  if (cancelIndex >= 0) {
    array.splice(cancelIndex, 1);
  }
}


function addEntityInMotionToArray(entity: Entity, start: Vec3 | Quaternion, end: Vec3 | Quaternion, durationMs: number, id: number, array: EntityInMotion[]) {
  const curTimeSinceEpoch = Date.now();

  const entityInMotion: EntityInMotion = {
    entity: entity,
    startTime: curTimeSinceEpoch,
    endTime: curTimeSinceEpoch + durationMs,
    durationMs: durationMs,
    start: start.clone(),
    end: end.clone(),
    id: id,
  }

  array.push(entityInMotion);
}


/* Defs */

type EntityInMotion = {
  entity: Entity,
  startTime: number,
  endTime: number,
  durationMs: number,
  start: Vec3 | Quaternion,
  end: Vec3 | Quaternion,
  id: number,
}

Component.register(DoorsTrigger);