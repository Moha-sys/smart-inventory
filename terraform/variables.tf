variable "aws_region" {
  description = "AWS region to deploy resources"
  type        = string
  default     = "us-east-1"
}

variable "project_name" {
  description = "Prefix used to name and tag all AWS resources"
  type        = string
  default     = "smart-inventory"
}

variable "instance_type" {
  description = "EC2 instance size"
  type        = string
  default     = "t3.small"
}

variable "vpc_cidr" {
  description = "Private IP address range for the custom VPC"
  type        = string
  default     = "10.0.0.0/16"
}

variable "public_subnet_cidr" {
  description = "Smaller IP range inside the VPC for our public subnet"
  type        = string
  default     = "10.0.1.0/24"
}