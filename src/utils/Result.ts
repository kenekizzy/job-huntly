export type Result<T, E = Error> = Success<T, E> | Failure<T, E>;

export class Success<T, E> {
  readonly value: T;

  private constructor(value: T) {
    this.value = value;
  }

  static create<T, E>(value: T): Result<T, E> {
    return new Success(value);
  }

  isSuccess(): this is Success<T, E> {
    return true;
  }

  isFailure(): this is Failure<T, E> {
    return false;
  }
}

export class Failure<T, E> {
  readonly error: E;

  private constructor(error: E) {
    this.error = error;
  }

  static create<T, E>(error: E): Result<T, E> {
    return new Failure(error);
  }

  isSuccess(): this is Success<T, E> {
    return false;
  }

  isFailure(): this is Failure<T, E> {
    return true;
  }
}
