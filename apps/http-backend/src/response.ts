export const response = (res: any, statusCode: number, message: string, data?: any) => {
  res.status(statusCode).json({
    status: statusCode,
    message,
    data: data 
  })
}