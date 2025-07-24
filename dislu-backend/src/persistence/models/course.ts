/*
CLASE PARA EL ORM, La idea es que la lógica general del ORM este en el paquete persistence y después las clases para definir las tablas se encuentren en cada uno de los paquetes del model

EJEMPLO QUE ME DIO CHATGPT:

import { Model, DataTypes } from 'sequelize';
import sequelize from '../../db/connection';

export class CourseModel extends Model {}

CourseModel.init(
  {
    id: { type: DataTypes.UUID, primaryKey: true },
    title: DataTypes.STRING,
    organizationId: DataTypes.STRING,
    duration: DataTypes.INTEGER,
  },
  { sequelize, modelName: 'Course' }
);



*/ 