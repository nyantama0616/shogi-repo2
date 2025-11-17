type Ok<T> = {
  readonly success: true;
  readonly data: T;
  readonly error?: never;
};

type Fail<E extends Error = Error> = {
  readonly success: false;
  readonly data?: never;
  readonly error: E;
};

export type Result<T, E extends Error = Error> = Ok<T> | Fail<E>;

export const Ok = <T>(data: T): Ok<T> => ({
  success: true,
  data,
});

export const Err = <E extends Error>(error: E): Fail<E> => ({
  success: false,
  error,
});
