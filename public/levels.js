(function (root, factory) {
  const levels = factory();
  if (typeof module === "object" && module.exports) {
    module.exports = levels;
  } else {
    root.CRUCIBLE_LEVELS = levels;
  }
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  return [
    {
      title: "Calm Furnace",
      target: 0.35,
      gravityEvery: 5,
      crusts: [[4,2],[9,3],[7,7]]
    },
    {
      title: "Split-Lane Foundry",
      target: 0.55,
      gravityEvery: 4,
      crusts: [[3,2],[5,3],[8,2],[10,4],[4,7],[8,7]]
    },
    {
      title: "Cross-Draft Bay",
      target: 0.57,
      gravityEvery: 4,
      crusts: [[3,3],[6,2],[9,3],[4,6],[7,7],[10,6]]
    },
    {
      title: "Tapping Spout",
      target: 0.59,
      gravityEvery: 4,
      crusts: [[2,2],[5,4],[8,2],[11,3],[4,7],[7,5],[10,7]]
    },
    {
      title: "Thermal Eddy",
      target: 0.60,
      gravityEvery: 3,
      crusts: [[3,2],[6,4],[9,2],[11,5],[3,7],[6,6],[9,7]]
    },
    {
      title: "Slag Channel",
      target: 0.62,
      gravityEvery: 4,
      crusts: [[2,3],[4,2],[7,3],[10,2],[3,6],[6,7],[9,6],[11,7]]
    },
    {
      title: "Baffle Chamber",
      target: 0.64,
      gravityEvery: 3,
      crusts: [[3,2],[5,5],[7,2],[10,4],[2,7],[5,7],[8,6],[11,3]]
    },
    {
      title: "Vortex Hearth",
      target: 0.65,
      gravityEvery: 3,
      crusts: [[5,3],[8,3],[5,6],[8,6],[3,4],[10,5],[6,2],[7,7]]
    },
    {
      title: "Dross Trench",
      target: 0.67,
      gravityEvery: 3,
      crusts: [[2,2],[5,3],[8,2],[11,3],[4,5],[7,5],[10,5],[3,7],[9,7]]
    },
    {
      title: "Twin Crucibles",
      target: 0.68,
      gravityEvery: 3,
      crusts: [[3,2],[4,4],[3,6],[6,3],[7,6],[9,2],[10,4],[9,7],[11,6]]
    },
    {
      title: "Cinder Lattice",
      target: 0.70,
      gravityEvery: 3,
      crusts: [[2,2],[5,2],[8,2],[11,2],[3,5],[6,5],[9,5],[4,7],[7,7],[10,7]]
    },
    {
      title: "Kiln Labyrinth",
      target: 0.71,
      gravityEvery: 3,
      crusts: [[2,3],[4,2],[6,4],[8,2],[10,3],[3,6],[5,7],[7,5],[9,7],[11,6]]
    },
    {
      title: "Shear Valve",
      target: 0.72,
      gravityEvery: 2,
      crusts: [[3,2],[6,3],[9,2],[11,4],[2,5],[5,5],[8,5],[4,7],[7,7],[10,6]]
    },
    {
      title: "Pouring Floor",
      target: 0.73,
      gravityEvery: 3,
      crusts: [[2,2],[4,4],[6,2],[8,4],[10,2],[11,5],[3,6],[5,7],[7,6],[9,7],[11,7]]
    },
    {
      title: "Magma Sluice",
      target: 0.74,
      gravityEvery: 2,
      crusts: [[2,3],[4,2],[6,3],[8,2],[10,3],[3,5],[6,5],[9,5],[4,7],[7,7],[10,7]]
    },
    {
      title: "Ingot Press",
      target: 0.75,
      gravityEvery: 2,
      crusts: [[3,2],[5,3],[7,2],[9,3],[11,2],[2,5],[5,6],[8,5],[11,6],[4,7],[9,7]]
    },
    {
      title: "Refining Well",
      target: 0.76,
      gravityEvery: 3,
      crusts: [[2,2],[4,3],[6,2],[8,3],[10,2],[11,4],[2,6],[4,7],[6,6],[8,7],[10,6],[7,4]]
    },
    {
      title: "Blast Tuyere",
      target: 0.77,
      gravityEvery: 2,
      crusts: [[2,2],[5,2],[8,2],[11,2],[3,4],[6,4],[9,4],[2,6],[5,6],[8,6],[11,6],[7,7]]
    },
    {
      title: "White-Heat Core",
      target: 0.78,
      gravityEvery: 2,
      crusts: [[2,2],[4,2],[6,3],[8,2],[10,2],[11,4],[3,5],[5,5],[7,5],[9,5],[2,7],[6,7],[10,7]]
    },
    {
      title: "Grand Planimeter",
      target: 0.80,
      gravityEvery: 2,
      crusts: [[2,2],[4,3],[6,2],[8,3],[10,2],[11,3],[3,5],[5,4],[7,5],[9,4],[11,6],[2,7],[5,7],[8,7]]
    }
  ];
});
