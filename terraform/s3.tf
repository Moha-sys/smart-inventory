# Get your AWS Account ID to make the S3 bucket name globally unique
data "aws_caller_identity" "current" {}

# 1. Create the S3 bucket (for inventory reports / backups)
resource "aws_s3_bucket" "app_bucket" {
  bucket        = "${var.project_name}-backups-${data.aws_caller_identity.current.account_id}"
  force_destroy = true

  tags = {
    Name = "${var.project_name}-bucket"
  }
}

# 2. Block all public access (AWS security best practice)
resource "aws_s3_bucket_public_access_block" "app_bucket_block" {
  bucket = aws_s3_bucket.app_bucket.id

  block_public_acls       = true
  block_public_policy     = true
  ignore_public_acls      = true
  restrict_public_buckets = true
}