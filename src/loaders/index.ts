import { Application } from 'express';
import expressLoader from './expressLoader';
import mongooseLoader from './mongooseLoader';
import socketLoader from './socketLoader';
import { Server } from 'socket.io';

export default async ({
  expressApp,
  ioServer,
}: {
  expressApp: Application;
  ioServer: Server;
}) => {
  await mongooseLoader();
  console.log('✌️ DB loaded and connected!');

  expressLoader({ app: expressApp });
  console.log('✌️ Express loaded');

  socketLoader({ ioServer });
  console.log('✌️ Web Socket loaded');
};
