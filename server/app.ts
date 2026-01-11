import express from "express";
import cors from "cors";
import { ApolloServer } from "@apollo/server";
import { expressMiddleware } from "@apollo/server/express4";
import { ApolloServerPluginLandingPageLocalDefault } from "@apollo/server/plugin/landingPage/default";

import { typeDefs } from "./app/graphql/typeDefs";
import { resolvers } from "./app/graphql/resolvers";
import { getUserFromToken } from "./app/middleware/auth";
import { upload } from "./app/middleware/upload";

export const createApp = async () => {
  const app = express();

  const server = new ApolloServer({
    typeDefs,
    resolvers,
    plugins: [ApolloServerPluginLandingPageLocalDefault()]
  });

  await server.start();

  app.use(
    "/graphql",
    cors(),
    upload.single("image"), // 🔥 multer before GraphQL
    express.json(),      // MUST be here
    (req, _res, next) => {
    if (req.method === "GET") {
      req.body = {};
    }
    next();
  },
    expressMiddleware(server, {
      context: async ({ req }) => ({
        user: getUserFromToken(req),
        file: (req as any).file
      })
    })
  );

  return app;
};
