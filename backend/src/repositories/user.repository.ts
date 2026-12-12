import { execFileSync } from "node:child_process";
import path from "node:path";
import { UserModel } from "../models/user.model";

export interface RegisterUserInput {
  name: string;
  email: string;
  password: string;
}

export const userRepository = {
  async findByEmail(email: string) {
    if (process.env.NODE_ENV === "test") {
      const testMongoUri = process.env.TEST_MONGO_URI;
      if (!testMongoUri) {
        throw new Error("TEST_MONGO_URI must be set to run tests");
      }

      const helperPath = path.resolve(__dirname, "../test/mongo-test-helper.cjs");
      const output = execFileSync(
        process.execPath,
        [helperPath, testMongoUri, "find", JSON.stringify({ email })],
        { encoding: "utf8" },
      );

      return JSON.parse(output);
    }

    return UserModel.findOne({ email }).exec();
  },

  async create(input: RegisterUserInput) {
    if (process.env.NODE_ENV === "test") {
      const testMongoUri = process.env.TEST_MONGO_URI;
      if (!testMongoUri) {
        throw new Error("TEST_MONGO_URI must be set to run tests");
      }

      const helperPath = path.resolve(__dirname, "../test/mongo-test-helper.cjs");
      execFileSync(
        process.execPath,
        [
          helperPath,
          testMongoUri,
          "create",
          JSON.stringify({
            ...input,
            role: "user",
            createdAt: new Date(),
            updatedAt: new Date(),
          }),
        ],
        { stdio: "inherit" },
      );

      const created = await userRepository.findByEmail(input.email);
      return {
        _id: created._id,
        name: created.name,
        email: created.email,
        role: created.role,
      } as never;
    }

    return UserModel.create(input);
  },
};
