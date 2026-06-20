// FlixFusion: extracted into its own module specifically so it's unit-
// testable in isolation (see __tests__/genreMap.test.js) without needing
// to import the whole movieController and its Express/TMDB dependencies
// just to check a lookup table.
const GENRE_MAP = {
  action: 28,
  comedy: 35,
  horror: 27,
  romance: 10749,
  documentary: 99,
};

export default GENRE_MAP;
